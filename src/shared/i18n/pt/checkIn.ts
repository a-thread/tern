import type { checkIn as en } from '../en/checkIn';
import type { Messages } from '../messages';

export const checkIn: Messages<typeof en> = {
  checkIn: {
    mood: 'Humor',
    n1IsVeryLow: '1 é muito baixo, 10 é ótimo.',
    stress: 'Estresse',
    n1IsCalm10: '1 é calma, 10 é estresse muito alto.',
    checkIn: 'Registrar',
    next: 'Próximo',
    notSet: '{{label}}, sem valor',
    outOf: '{{label}} {{score}} de {{max}}',
    scaleTapASegment: 'Escala de {{label}}, toque em um trecho para definir',
    setTo: 'Definir {{label}} como {{score}}',
    raiseBy1: 'Aumentar {{label}} em 1',
    lowerBy1: 'Diminuir {{label}} em 1',
    thereAreNoRight:
      '{{hint}} Não existe resposta certa. O Tern só mostra o padrão ao longo do tempo.',
    thisWeek: 'Esta semana',
    n7DayAverage: 'Média de 7 dias',
    details: 'Detalhes',
    date: 'Data',
    notSet2: 'Sem valor',
    removeSCheckIn: 'Remover o registro de humor de {{dayLabel}}',
  },
  noteField: {
    whereYouWereWho: 'Onde você estava, com quem, que gosto tinha…',
    noteAboutThisMeal: 'Nota sobre esta refeição',
    optional: 'Opcional',
    charactersLeft: '{{left}} caracteres restantes',
  },
  digestion: {
    title: 'Digestão',
    howDidItGo: 'Como foi?',
    whatThisIs: 'Sua última evacuação, de tempestade a sol. Registre cada uma.',
    pickOne: 'Toque em como foi',
    rating: 'Como foi',
    onlyForYou:
      'Só você vê isto. Nada é pontuado nem premiado: está aqui para rever junto com o que você comeu.',
    remove: 'Remover este registro',
  },
  mealCheckIn: {
    yourSnack: 'seu lanche',
    howWasIt: 'Como foi?',
    howWas: 'Como foi o {{words}}?',
    howFullAreYou: 'Como ficou a fome?',
    fullness: 'Saciedade',
    howDoYouFeel: 'Como você se sente?',
    feeling: 'Sensação',
    noteOptional: 'Nota (opcional)',
    thereAreNoRight:
      'Não existe resposta certa. Com o tempo, o Tern só mostra como as refeições costumam cair para você.',
    removeThisNote: 'Remover esta nota',
  },
};
