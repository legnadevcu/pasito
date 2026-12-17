import {
  addDays,
  addMonths,
  addWeeks,
  differenceInCalendarDays,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import { es } from 'date-fns/locale';

/** Crea una fecha local a partir de una clave YYYY-MM-DD (sin zona horaria). */
export function fromDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

/** Convierte una fecha local a clave YYYY-MM-DD. */
export function toDateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function todayKey(): string {
  return toDateKey(new Date());
}

export function addDaysKey(key: string, amount: number): string {
  return toDateKey(addDays(fromDateKey(key), amount));
}

export function addMonthsKey(key: string, amount: number): string {
  return toDateKey(addMonths(fromDateKey(key), amount));
}

export function daysBetween(startKey: string, endKey: string): number {
  return differenceInCalendarDays(fromDateKey(endKey), fromDateKey(startKey));
}

/** Lista inclusiva de claves YYYY-MM-DD entre dos fechas. */
export function listDateKeys(startKey: string, endKey: string): string[] {
  if (startKey > endKey) return [];
  return eachDayOfInterval({ start: fromDateKey(startKey), end: fromDateKey(endKey) }).map(toDateKey);
}

export function displayDate(key: string, pattern = "d 'de' MMMM"): string {
  return format(fromDateKey(key), pattern, { locale: es });
}

export function displayWeekday(key: string): string {
  return format(fromDateKey(key), "EEEE d 'de' MMMM", { locale: es });
}

export function displayShortDate(key: string): string {
  return format(fromDateKey(key), 'd MMM', { locale: es });
}

/**
 * Convierte el texto de plazo escrito por el usuario ("en 3 meses", "en 2 semanas",
 * "en 10 días") o una fecha YYYY-MM-DD a una clave YYYY-MM-DD.
 * Devuelve null si el texto no es válido.
 */
export function parseDeadlineInput(input: string, fromKey: string): string | null {
  const trimmed = input.trim().toLowerCase();
  if (!trimmed) return null;

  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const parsed = fromDateKey(trimmed);
    if (Number.isNaN(parsed.getTime()) || toDateKey(parsed) !== trimmed) return null;
    return trimmed;
  }

  const match = trimmed.match(/^en\s+(\d+)\s+(d[ií]a|d[ií]as|semana|semanas|mes|meses)$/);
  if (!match) return null;
  const amount = Number(match[1]);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  const unit = match[2];
  if (unit.startsWith('d')) return addDaysKey(fromKey, amount);
  if (unit.startsWith('semana')) return toDateKey(addWeeks(fromDateKey(fromKey), amount));
  return addMonthsKey(fromKey, amount);
}

export function weekStartKey(key: string, weekStartsOn: 0 | 1): string {
  return toDateKey(startOfWeek(fromDateKey(key), { weekStartsOn }));
}

/** Días visibles del calendario mensual (semanas completas). */
export function getMonthCalendarDays(monthKey: string, weekStartsOn: 0 | 1): string[] {
  const base = fromDateKey(monthKey);
  const start = startOfWeek(startOfMonth(base), { weekStartsOn });
  const end = endOfWeek(endOfMonth(base), { weekStartsOn });
  return eachDayOfInterval({ start, end }).map(toDateKey);
}

export function shiftMonthKey(monthKey: string, amount: number): string {
  return toDateKey(addMonths(fromDateKey(monthKey), amount));
}
