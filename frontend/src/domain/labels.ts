import type { LogStatus, Recurrence } from './types';

const WEEKDAY_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export function describeRecurrence(recurrence: Recurrence): string {
  switch (recurrence.type) {
    case 'diaria':
      return 'Todos los días';
    case 'dias_semana':
      return recurrence.days
        .slice()
        .sort((a, b) => a - b)
        .map((d) => WEEKDAY_SHORT[d] ?? String(d))
        .join(', ');
    case 'cada_n_dias':
      return recurrence.every === 1 ? 'Todos los días' : `Cada ${recurrence.every} días`;
  }
}

export function describeLogStatus(status: LogStatus): string {
  switch (status) {
    case 'hecha':
      return 'Hecha';
    case 'hecha_corta':
      return 'Hecha en versión corta';
    case 'movida':
      return 'Movida';
    case 'omitida':
      return 'Omitida';
  }
}

export function describeGoalStatus(status: string): string {
  switch (status) {
    case 'activa':
      return 'Activa';
    case 'lograda':
      return 'Lograda';
    case 'pausada':
      return 'Pausada';
    case 'archivada':
      return 'Archivada';
    default:
      return status;
  }
}

export const DAYS_OF_WEEK = WEEKDAY_SHORT;
