import type { dayNote as en } from '../en/dayNote';
import type { Messages } from '../messages';

export const dayNote: Messages<typeof en> = {
  dayNoteField: {
    energyAchesSleepAnything:
      'Energía, molestias, sueño, lo que haya marcado el día…',
    noteAboutYourDay: 'Nota sobre tu día',
    charactersLeft: 'Quedan {{left}} caracteres',
  },
  dayNote: {
    canNoLongerBe:
      'Este día ({{dayLabel}}) ya no se puede cambiar. Copia tu nota si quieres conservarla.',
    removeThisNote: '¿Quitar esta nota?',
    sNoteWillBe: 'Se borrará la nota de este día ({{dayLabel}}).',
    note: 'Nota',
    howIsYourBody: '¿Cómo está tu cuerpo hoy?',
    howWasYourBody: '¿Cómo estuvo tu cuerpo?',
    removeSNote: 'Quitar la nota ({{dayLabel}})',
  },
};
