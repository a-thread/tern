import type { movement as en } from '../en/movement';
import type { Messages } from '../messages';

export const movement: Messages<typeof en> = {
  minutesRuler: {
    duration: 'Duración',
    minutes_one: '{{count}} minuto',
    minutes_other: '{{count}} minutos',
  },
  stepsRow: {
    steps: 'Pasos',
    theOnesYourPhone: 'Los que tu teléfono no contó',
    fewerSteps: 'Menos pasos',
    moreSteps: 'Más pasos',
    stepsTaken: 'Pasos dados',
  },
  exerciseDetail: {
    breathingStaysEasyAnd:
      'Respiras con calma y podrías mantener una conversación completa.',
    breathingPicksUpAnd: 'Respiras más rápido y hablar cuesta un poco.',
    breathingHardAFew:
      'Respiras fuerte: solo te salen unas cuantas palabras a la vez.',
    exercise: 'Ejercicio',
    exercises: 'Ejercicios',
    logItBy: 'Registrar por',
    duration: 'Duración',
    min: '{{minutes}} min',
    intensity: 'Intensidad',
    distance: 'Distancia',
    optional: 'Opcional',
    lessDistance: 'Menos distancia',
    moreDistance: 'Más distancia',
    addedToYourSteps:
      'Se suma a tus pasos del día, por si no traías el teléfono contigo.',
    alreadyInYourSteps:
      'Ya está en tus pasos, así que queda registrado pero no cuenta para un día de meta.',
    notSureHowHard: '¿No sabes qué tan intenso fue?',
    saveChanges: 'Guardar cambios',
  },
  exercises: {
    fromHealthApp: 'De {{healthApp}}: cámbialo allí',
    logMovement: 'Registrar movimiento',
    yesterdaysMovement: 'Movimiento de ayer',
    movement: 'Movimiento',
    logged: 'Registrado',
    min: '{{minutes}} min',
    intensity: 'Intensidad: {{effort}}',
    remove: 'Quitar {{label}}',
    searchExercises: 'Buscar ejercicios',
    exercise: 'Ejercicio',
    nothingMatchesTryOther:
      'No hay resultados para “{{trim}}”. Prueba con «Otro».',
    walkingRunningHikingAnd:
      'Caminar, correr, hacer senderismo y subir escaleras ya están en tus pasos, así que quedan registrados pero no cuentan para un día de meta.',
    movementCanBeLogged: 'Puedes registrar movimiento de hoy y de ayer.',
  },
};
