import type { logWeight as en } from '../en/logWeight';
import type { Messages } from '../messages';

export const logWeight: Messages<typeof en> = {
  logWeight: {
    editWeight: 'Editar peso',
    logWeight: 'Registrar peso',
    weight: 'Peso',
    add: 'Sumar {{amount}} {{weightLabel}}',
    subtract: 'Restar {{amount}} {{weightLabel}}',
    dayToDayChanges:
      'Los cambios de un día a otro son sobre todo agua. Tern muestra una tendencia suavizada.',
    skipWeighingIn: 'Omitir el pesaje ({{dayWord}})',
    skip: '{{dayWord}} sin pesaje',
    trend: 'Tendencia',
    details: 'Detalles',
    date: 'Fecha',
    units: 'Unidades',
    pounds: 'Libras',
    kilograms: 'Kilogramos',
  },
};
